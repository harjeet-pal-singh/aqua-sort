// Placeholder interface only — no ad SDK is included in MVP.
export interface AdService {
  isEnabled: boolean;
  showRewardedHint(): Promise<boolean>;
  showInterstitialBetweenLevels(): Promise<void>;
}

export const noopAdService: AdService = {
  isEnabled: false,
  async showRewardedHint() {
    return false;
  },
  async showInterstitialBetweenLevels() {
    // No-op in MVP
  },
};
