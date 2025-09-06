import { prices, type Prices } from "../data/price.js";

// Function to update global prices array
function updatePrices(newData: Prices[]) {
  newData.forEach((item) => {
    const index = prices.findIndex((p) => p.asset === item.asset);
    if (index !== -1) {
      // ✅ Update existing
      prices[index] = item;
    } else {
      // ✅ Insert new
      prices.push(item);
    }
  });
}

export function pricePollerFunction(payload: any) {
  const jsonString = Object.values(payload).join("");
  const result = JSON.parse(jsonString);

  const results: Prices[] = JSON.parse(result.message);

//   results.forEach((item) => {
//     console.log(
//       `UserID: ${item.asset}, Email: ${item.price}, Balance: ${item.decimal}`
//     );
//   });

  // ✅ Update global prices with latest values
  updatePrices(results);

  console.log("Updated prices:", prices);
}
