export async function addToRedisStream(
  redisName: string,       // Stream name
  groupName: string,       // Consumer group name
  data: Record<string, any>, // Data to send as a key-value object
  client: any
) {
  try {
    // Try creating the group (if it already exists, catch BUSYGROUP)
    try {
      await client.xGroupCreate(redisName, groupName, "$", { MKSTREAM: true });
      console.log(`Group "${groupName}" created for stream "${redisName}"`);
    } catch (err: any) {
      if (!err.message.includes("BUSYGROUP")) {
        console.error(`Error creating group ${groupName}:`, err.message);
        throw err;
      } else {
        // Group already exists, that's fine
        console.log("redis already exist");
      }
    }

    // Add data to the stream
    const messageId = await client.xAdd(
      redisName,
      "*",      // Let Redis assign an ID automatically
      JSON.stringify(data)
    );
    // console.log(`${messageId}, ${redisName}, ${JSON.stringify(data)}`);
    return messageId;
  } catch (e) {
    console.error("Error adding to Redis stream:", e);
    throw e;
  }
}


