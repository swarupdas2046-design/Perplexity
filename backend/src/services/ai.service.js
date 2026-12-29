import { ChatGoogle } from "@langchain/google/node";

const model = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GOOGLE_API_KEY,
});

const testAi = async () => {
  const response = await model.invoke("Why indian's are so intelligent? answer me in 300 words")
  console.log("Ai response :---->",response.content);
//   const stream = await model.stream("Why indian's are so intelligent? answer me in 300 words");
//   for await (const chunk of stream) {
//     console.log(chunk.text);
//   }
};




export default testAi;
