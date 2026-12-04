import axios from "axios";
import React from "react";

const Order = () => {
  const paymentNow = async () => {
    try {
      const apiRes = await axios.post(
        "http://localhost:5000/create-checkout-session",
      );

      window.location.href = apiRes.data.url;
    } catch (error) {
      console.log("Err", error);
    }
  };
  return (
    <div className="App">
      <button onClick={paymentNow}>Order Now</button>
    </div>
  );
};

export default Order;
