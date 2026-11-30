import config from '../product-config.json';

type ProductConfig = {
  mode: 'demo' | 'product';
  catElements: boolean;
  appName: string;
  tagline: string;
  appIcon: string;
  soundEffects: {
    catMeow: boolean;
  };
};

export const PRODUCT_CONFIG = config as ProductConfig;
