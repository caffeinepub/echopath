import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export interface VaultLock {
  id: bigint;
  amount: number;
  lockedAt: bigint;
  unlockAt: bigint;
  released: boolean;
  itemName: string;
}

export interface Goal {
  name: string;
  targetAmount: number;
}

export interface UserProfile {
  monthlyIncome: number;
  goal: Goal;
  spendingBalance: number;
  savingsBalance: number;
  willpowerScore: bigint;
  vaultLocks: VaultLock[];
  onboardingComplete: boolean;
}

// Helper to convert backend profile to frontend profile
function normalizeProfile(raw: unknown): UserProfile {
  const p = raw as Record<string, unknown>;
  return {
    monthlyIncome: Number(p.monthlyIncome ?? 0),
    goal: {
      name: String((p.goal as Record<string, unknown>)?.name ?? ''),
      targetAmount: Number((p.goal as Record<string, unknown>)?.targetAmount ?? 0),
    },
    spendingBalance: Number(p.spendingBalance ?? 0),
    savingsBalance: Number(p.savingsBalance ?? 0),
    willpowerScore: BigInt(String(p.willpowerScore ?? 0)),
    vaultLocks: ((p.vaultLocks as unknown[]) ?? []).map((l) => {
      const lock = l as Record<string, unknown>;
      return {
        id: BigInt(String(lock.id ?? 0)),
        amount: Number(lock.amount ?? 0),
        lockedAt: BigInt(String(lock.lockedAt ?? 0)),
        unlockAt: BigInt(String(lock.unlockAt ?? 0)),
        released: Boolean(lock.released ?? false),
        itemName: String(lock.itemName ?? ''),
      };
    }),
    onboardingComplete: Boolean(p.onboardingComplete ?? false),
  };
}

export function useGetMyProfile() {
  const { actor, isFetching } = useActor();

  return useQuery<UserProfile>({
    queryKey: ['myProfile'],
    queryFn: async () => {
      if (!actor) {
        return {
          monthlyIncome: 0,
          goal: { name: '', targetAmount: 0 },
          spendingBalance: 1000,
          savingsBalance: 0,
          willpowerScore: BigInt(0),
          vaultLocks: [],
          onboardingComplete: false,
        };
      }
      const result = await (actor as unknown as { getMyProfile: () => Promise<unknown> }).getMyProfile();
      return normalizeProfile(result);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompleteOnboarding() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      monthlyIncome,
      goalName,
      goalTarget,
    }: {
      monthlyIncome: number;
      goalName: string;
      goalTarget: number;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          completeOnboarding: (a: number, b: string, c: number) => Promise<unknown>;
        }
      ).completeOnboarding(monthlyIncome, goalName, goalTarget);
      return normalizeProfile(result);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}

export function useUpdateSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      monthlyIncome,
      goalName,
      goalTarget,
    }: {
      monthlyIncome: number;
      goalName: string;
      goalTarget: number;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          updateSettings: (a: number, b: string, c: number) => Promise<unknown>;
        }
      ).updateSettings(monthlyIncome, goalName, goalTarget);
      return normalizeProfile(result);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}

export function useLockFunds() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount, itemName }: { amount: number; itemName: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          lockFunds: (a: number, b: string) => Promise<{ ok?: unknown; err?: string }>;
        }
      ).lockFunds(amount, itemName);
      if (result.err) throw new Error(result.err);
      return normalizeProfile(result.ok!);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}

export function useReleaseLock() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (lockId: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          releaseLock: (id: bigint) => Promise<{ ok?: unknown; err?: string }>;
        }
      ).releaseLock(lockId);
      if (result.err) throw new Error(result.err);
      return normalizeProfile(result.ok!);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}

export function useSaveInstead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          saveInstead: (a: number) => Promise<{ ok?: unknown; err?: string }>;
        }
      ).saveInstead(amount);
      if (result.err) throw new Error(result.err);
      return normalizeProfile(result.ok!);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}

export function useAddFunds() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not initialized');
      const result = await (
        actor as unknown as {
          addFunds: (a: number) => Promise<unknown>;
        }
      ).addFunds(amount);
      return normalizeProfile(result);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['myProfile'], data);
    },
  });
}
