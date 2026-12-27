"""Remote smoke test using only a synthetic queue, never the Mandarin pilot."""
import json, os, sys, subprocess
from pathlib import Path
base=os.environ.get("OL_CONTRIBUTOR_URL","https://open-language-contributor-pilot.konradspyrka.workers.dev").rstrip("/")
admin=os.environ.get("OL_CONTRIBUTOR_ADMIN_TOKEN")
if not admin:
    admin=Path(".pilot-admin-token").read_text().strip()
class HTTPError(Exception):
    def __init__(self,status,body):self.code=status;super().__init__(f"HTTP {status}: {body[:200]}")
def request(path,body,token):
    # Feed credentials via stdin rather than exposing them in command arguments.
    cfg="\n".join(["url = "+json.dumps(base+path),"header = "+json.dumps("Authorization: Bearer "+token),"header = "+json.dumps("Content-Type: application/json"),"header = "+json.dumps("Accept: application/json, text/event-stream"),"data = "+json.dumps(json.dumps(body))])+"\n"
    proc=subprocess.run(["curl","-sS","--max-time","30","--config","-","--write-out","\n%{http_code}"],input=cfg,text=True,capture_output=True,check=True)
    raw,_,status=proc.stdout.rpartition("\n")
    if not 200<=int(status)<300:raise HTTPError(int(status),raw)
    return json.loads(raw)
def rpc(token,method,params=None):
    return request("/smoke/mcp",{"jsonrpc":"2.0","id":1,"method":method,"params":params or {}},token)["result"]
def tool(token,name,args=None):
    reply=rpc(token,"tools/call",{"name":name,"arguments":args or {}})
    result=json.loads(reply["content"][0]["text"])
    if reply.get("isError"): raise AssertionError(result)
    return result
users=[]
# Revoke a provisional test identity created during endpoint diagnostics, if present.
provisional=Path(".pilot-temp-test-token")
if provisional.exists():
    request("/smoke/admin/contributors",{"action":"revoke","id":json.loads(provisional.read_text())["id"]},admin)
    provisional.unlink()
try:
    request("/smoke/admin/reset-smoke",{},admin)
    for _ in range(3):
        users.append(request("/smoke/admin/contributors",{"action":"create"},admin))
    a,b,c=[u["token"] for u in users]
    for token in (a,b,c):
        assert rpc(token,"initialize",{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"OL synthetic smoke","version":"1"}})["protocolVersion"]=="2025-11-25"
    names=[t["name"] for t in rpc(a,"tools/list")["tools"]]
    assert "claim_task" in names and "claim_review" in names
    q=tool(a,"claim_task");assert q["task_id"].startswith("synthetic-smoke"),q
    print("Remote initialize, tools/list and isolated task claim: PASS")
    sub=tool(a,"submit_result",{"task_id":q["task_id"],"lease_id":q["lease_id"],"revision":q["revision"],"verdict":"correct","explanation":"Synthetic integration test only; not a linguistic evaluation.","suggestion":"","source_url":"https://example.org/smoke"})
    assert sub["status"]=="review";assert tool(a,"claim_review")["task"] is None
    for i,token in enumerate((b,c)):
        r=tool(token,"claim_review");assert r["task_id"]==q["task_id"]
        result=tool(token,"submit_review",{"task_id":r["task_id"],"review_id":r["review_id"],"verdict":"agree","explanation":"Synthetic integration test only; not an actual independent model review.","source_url":"https://example.org/smoke"})
        assert result["status"]==("review" if i==0 else "accepted")
    receipt=tool(a,"get_receipt",{"task_id":q["task_id"]});assert receipt["status"]=="accepted" and receipt["publication"]=="staged only"
    print("Remote submit -> two distinct reviewer identities -> staged receipt: PASS (synthetic)")
    try:
        rpc("invalid-token","tools/list")
        raise AssertionError("unauthorized request succeeded")
    except HTTPError as e: assert e.code==401
    print("Remote unauthorized request: PASS")
finally:
    for u in users:
        try:request("/smoke/admin/contributors",{"action":"revoke","id":u["id"]},admin)
        except Exception as e:print("Revocation failed:",type(e).__name__,file=sys.stderr)
