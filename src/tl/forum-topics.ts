import { LAYER } from "telegram/tl/AllTLObjects.js";
import { Api } from "telegram/tl/index.js";

type ForumMethod = "GetForumTopics" | "CreateForumTopic" | "EditForumTopic" | "DeleteTopicHistory";
type RequestConstructor = new (args: Record<string, unknown>) => Api.AnyRequest;

function request(namespace: "messages" | "channels", name: string, args: Record<string, unknown>): Api.AnyRequest {
  const Ctor = (Api[namespace] as unknown as Record<string, RequestConstructor>)[name];
  if (typeof Ctor !== "function") {
    throw new Error(`Telegram layer ${LAYER} has no ${namespace}.${name}; install the pinned schema first.`);
  }
  return new Ctor(args);
}

export function forumRequest(name: ForumMethod, args: Record<string, unknown> & { peer: Api.TypeInputPeer }): Api.AnyRequest {
  return request("messages", name, args);
}

export function toggleForumRequest(channel: Api.Channel, enabled: boolean): Api.AnyRequest {
  return request("channels", "ToggleForum", { channel, enabled, tabs: false, sidebar: false });
}

export interface ForumTopicsResponse {
  topics: unknown[];
  messages: Array<{ id: number }>;
  orderByCreateDate?: boolean;
}
