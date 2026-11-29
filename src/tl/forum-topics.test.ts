import assert from "node:assert/strict";
import { test } from "node:test";
import bigInt from "big-integer";
import { LAYER } from "telegram/tl/AllTLObjects.js";
import { Api } from "telegram/tl/index.js";
import { forumRequest, toggleForumRequest } from "./forum-topics.js";

const peer = new Api.InputPeerChannel({ channelId: bigInt(123), accessHash: bigInt(456) });

test("layer 233 forum requests use the current namespace and wire constructor IDs", () => {
  assert.equal(LAYER, 233);
  const requests = [
    [forumRequest("GetForumTopics", { peer, offsetDate: 0, offsetId: 0, offsetTopic: 0, limit: 50 }), 0x3ba47bff],
    [forumRequest("CreateForumTopic", { peer, title: "Test", randomId: bigInt(789) }), 0x2f98c3d5],
    [forumRequest("EditForumTopic", { peer, topicId: 42, title: "Renamed", closed: false }), 0xcecc1134],
    [forumRequest("DeleteTopicHistory", { peer, topMsgId: 42 }), 0xd2816f10],
  ] as const;
  for (const [request, id] of requests) {
    assert.equal(request.getBytes().readUInt32LE(0), id);
    assert.match(request.className, /^messages\./);
  }
});

test("toggle forum includes mandatory layer 233 layout booleans", () => {
  const channel = new Api.InputChannel({ channelId: bigInt(123), accessHash: bigInt(456) });
  const request = toggleForumRequest(channel as unknown as Api.Channel, true);
  const bytes = request.getBytes();
  assert.equal(bytes.readUInt32LE(0), 0xa2952b54);
  assert.equal(bytes.readUInt32LE(bytes.length - 12), 0x997275b5);
  assert.equal(bytes.readUInt32LE(bytes.length - 8), 0xbc799737);
  assert.equal(bytes.readUInt32LE(bytes.length - 4), 0xbc799737);
});
