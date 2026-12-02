import logo from './logo.svg';
import './App.css';
import axios from "axios";

function App() {
  const paymentNow = async () => {
    try {
      const apiRes = await axios.post("http://localhost:5000/create-checkout-session")

      window.location.href = apiRes.data.url

    } catch (error) {
      console.log("Err", error)
    }
  }
  return (
    <div className="App">
      <button onClick={paymentNow}>Order Now</button>
    </div>
  );
}

export default App;
