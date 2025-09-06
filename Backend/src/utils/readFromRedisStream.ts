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

    // return new Promise(async (resolve, reject) => {
      // ⏳ Timeout handler
      // const timer = setTimeout(() => {
      //   resolve({ status: "timeout", message: "Process timed out ⏳" });
      // }, 10000);
  
    while (1) {
      const response = await client.xReadGroup(
        GROUP_NAME,
        CONSUMER_NAME,
        { key: STREAM_KEY, id: ">" },
        { COUNT: 1, BLOCK: 0 }
      );
  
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

        // clearTimeout(timer); // stop timeout
    }}}
  // )
  // }