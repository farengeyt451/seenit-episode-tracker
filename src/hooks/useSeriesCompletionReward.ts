import { Nullable } from '@/utility-types';
import { RefObject, useEffect } from 'react';
import { balloon, confetti, useReward } from 'react-rewards';

interface UseSeriesCompletionRewardProps {
  isCompleted: boolean;
  isEnded: boolean;
  activeSeriesId: Nullable<number>;
  isRewardShownMap: Record<number, boolean>;
  balloonsRewardRef: RefObject<Nullable<HTMLElement>>;
  confettiRewardRef: RefObject<Nullable<HTMLElement>>;
  setIsRewardShown: (seriesId: number) => void;
}

export const useSeriesCompletionReward = ({
  isCompleted,
  isEnded,
  activeSeriesId,
  isRewardShownMap,
  setIsRewardShown,
  balloonsRewardRef,
  confettiRewardRef,
}: UseSeriesCompletionRewardProps) => {
  const { reward: balloonsReward, isAnimating: isBalloonsAnimating } = useReward(balloonsRewardRef, balloon, {
    spread: 75,
    count: 10,
  });
  const { reward: confettiReward, isAnimating: isConfettiAnimating } = useReward(confettiRewardRef, confetti, {
    spread: 45,
    count: 50,
  });

  useEffect(() => {
    const shouldShowReward =
      isCompleted &&
      isEnded &&
      !isBalloonsAnimating &&
      !isConfettiAnimating &&
      activeSeriesId &&
      !isRewardShownMap?.[activeSeriesId];

    if (shouldShowReward) {
      setIsRewardShown(activeSeriesId);
      balloonsReward();
      confettiReward();
    }
  }, [
    isCompleted,
    isEnded,
    activeSeriesId,
    isRewardShownMap,
    setIsRewardShown,
    balloonsReward,
    isBalloonsAnimating,
    confettiReward,
    isConfettiAnimating,
  ]);
};
