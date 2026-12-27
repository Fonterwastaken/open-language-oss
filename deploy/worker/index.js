// Reuse the same learner API as Pages; serve the verified public release otherwise.
import { onRequest } from '../../functions/api/learner/[[path]].js';

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/learner' || path.startsWith('/api/learner/')) {
      return onRequest({ request, env });
    }
    return env.ASSETS.fetch(request);
  },
};
