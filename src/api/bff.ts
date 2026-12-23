import { graphql, GraphQLError, subscribe } from './client';
import type {
  ContactRequest,
  DietPlan,
  DietPlanCode,
  Exercise,
  LoginRequest,
  PlanTier,
  RegisterRequest,
  ResetPasswordRequest,
  VideoFrame,
} from './types';

export const login = async (input: LoginRequest) =>
  (
    await graphql<{ login: { token: string; username: string } }>(
      `mutation Login($input: LoginInput!) {
        login(input: $input) { token username }
      }`,
      { input },
    )
  ).login;

export const register = async (input: RegisterRequest) =>
  (
    await graphql<{ register: { id: string; username: string; email: string } }>(
      `mutation Register($input: RegisterInput!) {
        register(input: $input) { id username email }
      }`,
      { input },
    )
  ).register;

export const resetPassword = async (input: ResetPasswordRequest) =>
  (
    await graphql<{ resetPassword: { message: string } }>(
      `mutation ResetPassword($input: ResetPasswordInput!) {
        resetPassword(input: $input) { message }
      }`,
      { input },
    )
  ).resetPassword;

export const sendContactMessage = async (input: ContactRequest) =>
  (
    await graphql<{ sendContactMessage: { message: string } }>(
      `mutation SendContact($input: ContactInput!) {
        sendContactMessage(input: $input) { message }
      }`,
      { input },
    )
  ).sendContactMessage;

export const getDietPlan = async (planCode: DietPlanCode): Promise<DietPlan> => {
  const { dietPlan } = await graphql<{ dietPlan: DietPlan | null }>(
    `query DietPlan($planCode: String!) {
      dietPlan(planCode: $planCode) { planCode title meals }
    }`,
    { planCode },
  );
  if (!dietPlan) throw new GraphQLError('NOT_FOUND', 'Diet plan not found');
  return dietPlan;
};

// Body parts are cached in memory per tier: loaded once, never refetched on
// navigation or re-render. A failed load is not cached and is not retried
// automatically.
const bodyPartsCache = new Map<PlanTier, Promise<string[]>>();

export const getBodyParts = (plan: PlanTier): Promise<string[]> => {
  const cached = bodyPartsCache.get(plan);
  if (cached) return cached;
  const request = graphql<{ bodyParts: string[] }>(
    `query BodyParts($plan: PlanTier!) { bodyParts(plan: $plan) }`,
    { plan },
  ).then((data) => data.bodyParts);
  bodyPartsCache.set(plan, request);
  request.catch(() => bodyPartsCache.delete(plan));
  return request;
};

export const getExercises = async (bodyPart: string) =>
  (
    await graphql<{ exercises: Exercise[] }>(
      `query Exercises($bodyPart: String!) {
        exercises(bodyPart: $bodyPart) { id name gifUrl gifDataUrl bodyPart }
      }`,
      { bodyPart },
    )
  ).exercises;

// Live pose-detection frames arrive as a GraphQL subscription (JPEG, base64).
export const subscribeVideoFrames = (
  onFrame: (frame: VideoFrame) => void,
  onError?: (error: Error) => void,
) =>
  subscribe<{ videoFrame: VideoFrame }>(
    `subscription VideoFrame { videoFrame { jpegBase64 } }`,
    { onData: (data) => onFrame(data.videoFrame), onError },
  );

export const resetVision = async () =>
  (await graphql<{ resetVision: boolean }>(`mutation ResetVision { resetVision }`)).resetVision;
