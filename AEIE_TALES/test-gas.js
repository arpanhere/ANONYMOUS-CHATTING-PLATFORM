// Uses the LIVE URL from index.html
const URL = "https://script.google.com/macros/s/AKfycbyxNHy3VApSwF4UAH04GL8EworFtCZeVGjq_wUs60ddEgKZJdpAIDw5BOVU83mYWVE55A/exec";

const TEST_DEVICE_ID = "test-device-abc-123";
const TEST_POST_ID   = "test-" + Date.now();

async function test() {
  // ── 1. Add a post ────────────────────────────────────────────
  console.log("\n── 1. addPost ──────────────────────────────────");
  try {
    const res = await fetch(URL, {
      method: "POST",
      body: JSON.stringify({
        action: "addPost",
        deviceId: TEST_DEVICE_ID,
        post: {
          id: TEST_POST_ID,
          content: "🔥 Test post from test-gas.js",
          category: "gossip",
          author: "TestBot",
          timestamp: new Date().toISOString()
        }
      })
    });
    console.log("Status:", res.status);
    const body = await res.text();
    console.log("Body:", body);
    const json = JSON.parse(body);
    if (json.success) console.log("✅ addPost: OK");
    else console.error("❌ addPost failed:", json);
  } catch (err) {
    console.error("❌ addPost error:", err.message);
  }

  // ── 2. Add a reply to that post ──────────────────────────────
  console.log("\n── 2. addReply ─────────────────────────────────");
  const REPLY_ID = "reply-" + Date.now();
  try {
    const res = await fetch(URL, {
      method: "POST",
      body: JSON.stringify({
        action: "addReply",
        postId: TEST_POST_ID,
        deviceId: TEST_DEVICE_ID,
        reply: {
          id: REPLY_ID,
          content: "👽 Test reply from test-gas.js",
          author: "TestBot",
          timestamp: new Date().toISOString()
        }
      })
    });
    console.log("Status:", res.status);
    const body = await res.text();
    console.log("Body:", body);
    const json = JSON.parse(body);
    if (json.success) console.log("✅ addReply: OK");
    else console.error("❌ addReply failed:", json);
  } catch (err) {
    console.error("❌ addReply error:", err.message);
  }

  // ── 3. Get all posts and verify ──────────────────────────────
  console.log("\n── 3. getPosts ─────────────────────────────────");
  try {
    const res  = await fetch(`${URL}?action=getPosts`);
    console.log("Status:", res.status);
    const body = await res.text();
    const json = JSON.parse(body);

    if (json.posts) {
      console.log(`✅ getPosts: OK — ${json.posts.length} post(s) returned`);
      const mine = json.posts.find(p => p.id === TEST_POST_ID);
      if (mine) {
        console.log("✅ Test post found in feed");
        console.log("   Replies:", mine.replies.length);
        if (mine.replies.find(r => r.id === REPLY_ID))
          console.log("✅ Test reply nested correctly under the post");
        else
          console.warn("⚠️  Reply not nested under post (may need a moment to propagate)");
        // Confirm deviceId is NOT leaking to the client
        if (!mine.deviceId)
          console.log("✅ DeviceId correctly hidden from client payload");
        else
          console.warn("⚠️  DeviceId is leaking to the client — check your GAS script");
      } else {
        console.warn("⚠️  Test post not found in feed");
      }
    } else {
      console.error("❌ getPosts failed:", json);
    }
  } catch (err) {
    console.error("❌ getPosts error:", err.message);
  }

  console.log("\n────────────────────────────────────────────────");
  console.log("Done. Check your Google Sheet to see the new rows.");
}

test();
