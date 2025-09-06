export async function readRedisStream(
  STREAM_KEY: string,
  GROUP_NAME: string,
  CONSUMER_NAME: string,
  client: any,
  callbackFunction: any
) {
  try {
    await client.xGroupCreate(STREAM_KEY, GROUP_NAME, "0", { MKSTREAM: true });
    console.log(`Consumer group '${GROUP_NAME}' created`);
  } catch (err: any) {
    if (!err.message.includes("BUSYGROUP")) {
      throw err;
    }
    console.log(`Consumer group '${GROUP_NAME}' already exists`);
  }

  while (1) {
    const response = await client.xReadGroup(
      GROUP_NAME,
      CONSUMER_NAME,
      { key: STREAM_KEY, id: ">" },
      { COUNT: 1, BLOCK: 0 }
    );
    
    // console.log(response);

    if (!response) continue;
    

    const { messages } = response[0];
    // console.log("Received message:", JSON.stringify(messages));
    for (const msg of messages) {
      const { id, message } = msg;

      // Case: producer pushed JSON string under a field (e.g. "message")
      let payload: any = {};
      for (const key in message) {
        payload[key] = message[key];
      }

      // console.log("Received message:", id, JSON.stringify(payload));

      callbackFunction(payload);

      // // Push to callback queue
      // await client.xAdd("callback-queue", "*",
      //   ...Object.entries({
      //     id: payload.userId, // Assuming userId will be a property in the reconstructed payload
      //     email: payload.userEmail, // Assuming userEmail will be a property in the reconstructed payload
      //   }).flat()
      // );

      // Acknowledge
      await client.xAck(STREAM_KEY, GROUP_NAME, id);
      console.log(`Acknowledged ${id}`);
    }
  }
}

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

