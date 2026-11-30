import weights from './weights.json' with { type: 'json' };
import { createRanker, type Model } from './model';

export const pretrainedRanker = createRanker(weights as Model);
