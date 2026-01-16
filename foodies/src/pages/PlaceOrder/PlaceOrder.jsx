import React, { useContext, useState } from 'react';
import './PlaceOrder.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import {RAZORPAY_KEY} from '../../util/constant';
import {useNavigate} from "react-router-dom";

const PlaceOrder = () => {
    const {foodList, quantities, setQuantities, token} = useContext(StoreContext);
    const navigate= useNavigate();

    const [data, setData] = useState({
      firstName: '',
      lastName: '',
      email: '',
      enrollmentNumber: '',
      phoneNumber: '',
      department: '',
      year: ''
    });

    const onChangeHandler=(event)=>{
      const name =event.target.name;
      const value =event.target.value;
      setData(data =>({...data, [name]:value}));
    }

    const onSubmitHandler =async(event) =>{
      event.preventDefault();
      const orderData = {
        userAddress:`${data.firstName} ${data.lastName}, ${data.enrollmentNumber}, ${data.year}, ${data.department}`,
        phoneNumber : data.phoneNumber,
        email: data.email,
        orderedItems: cartItems.map(item =>({
          foodId: item.foodId,
          quantity: quantities[item.id],
          price: item.price * quantities[item.id],
          category: item.category,
          imageUrl: item.imageUrl,
          description: item.description,
          name: item.name
        })),
        amount: total.toFixed(2),
        orderStatus: "Preparing"
      };

      try {
        const response= await axios.post('http://localhost:8080/api/orders/create', orderData, {headers:{'Authorization': `Bearer ${token}`}});
        if(response.status===201 && response.data.razorpayOrderId){
          // initiate payment
          initiateRazorpayPayment(response.data);
        }else{
          toast.error("Unable to place order. Please try again.");
        }
      } catch (error) {
        toast.error("Unable to place order. Please try again");
      }
    };

    const initiateRazorpayPayment =(order)=>{
      const options ={
        key: RAZORPAY_KEY,
        amount: order.amount, //convert paise to rupee
        currency: "INR",
        name: "CampusBytes",
        description: "Food order payment",
        order_id: order.razorpayOrderId,
        handler: async function(razorpayResponse){
          await verifyPayment(razorpayResponse);
        },
        prefill: {
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          contact: data.phoneNumber
        },
        theme: {color: "#3399cc"},
        modal: {
          ondismiss: async function(){
            toast.error("Payment cancelled.");
            await deleteOrder(order.id);
          },
        },
      };
      const razorpay =new window.Razorpay(options);
      razorpay.open();
    };
    const verifyPayment=async(razorpayResponse)=>{
      const paymentData ={
        razorpay_payment_id: razorpayResponse.razorpay_payment_id,
        razorpay_order_id: razorpayResponse.razorpay_order_id,
        razorpay_signature: razorpayResponse.razorpay_signature
      };
      try {
        const response= await axios.post('http://localhost:8080/api/orders/verify', paymentData, {headers:{'Authorization': `Bearer ${token}`}});
        if(response.status===200){
          toast.success('Payment successful.');
          await clearCart();
          navigate('/myorders');
        }else{
          toast.error('Payment failed. Please try again.');
          navigate('/');
        }
      } catch (error) {
        toast.error('Payment failed. Please try again');
      }
    };

    const deleteOrder =async (orderId)=>{
      try {
        await axios.delete("http://localhost:8080/api/orders/"+orderId, {headers: {'Authorization':`Bearer ${token}`}});
      } catch (error) {
        toast.error('Something went wrong. Contact Jay Chouksey.');
      }
    };

    const clearCart =async()=>{
      try {
        await axios.delete("http://localhost:8080/api/cart", {headers:{'Authorization':`Bearer ${token}`}});
        setQuantities({});
      } catch (error) {
        toast.error("Error while clearing the cart.");
      }
    };

  //cart items
  const cartItems = foodList.filter(food => quantities[food.id] > 0);

  //calculations
  const subtotal =cartItems.reduce((acc, food) => acc+ food.price * quantities[food.id], 0);
  const tax= subtotal*0.1; //10% tax
  const total = subtotal + tax;
  
    return (
    <div className="container mt-2">                                       
      <div className="bg-light">
      <div className="container">
        <main>
        <div className="py-5 text-center">
            <img
            className="d-block mx-auto "
            src={assets.logo}
            alt=""
            width="100"
            height="100"
            />
            </div>
          <div className="row g-5 container mt-2">           
            <div className="col-md-5 col-lg-4 order-md-last">
              <h4 className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-primary">Your cart</span>
                <span className="badge bg-primary rounded-pill">{cartItems.length}</span>
              </h4>
              <ul className="list-group mb-3">
                {cartItems.map(item =>(
                    <li className="list-group-item d-flex justify-content-between lh-sm">
                    <div>
                      <h6 className="my-0">{item.name}</h6>
                      <small className="text-muted">Qty: {quantities[item.id]}</small>
                    </div>
                    <span className="text-muted">₹{item.price * quantities[item.id]}</span>
                  </li>
                ))}
                <li className="list-group-item d-flex justify-content-between">
                  <div>
                    
                    <span className="text-muted">Tax (10%)</span>
                  </div>
                  <span className="text-muted">₹{tax.toFixed(2)}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Total (INR)</span>
                  <strong>₹{total.toFixed(2)}</strong>
                </li>
              </ul>

            </div>

           
            <div className="col-md-7 col-lg-8">
              <h4 className="mb-3">Billing section</h4>
              <form className="needs-validation" onSubmit={onSubmitHandler}>
                <div className="row g-3">
                  <div className="col-sm-6">
                    <label htmlFor="firstName" className="form-label">
                      First name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="firstName"
                      required
                      name="firstName"
                      onChange={onChangeHandler}
                      value={data.firstName}
                    />
                   
                  </div>

                  <div className="col-sm-6">
                    <label htmlFor="lastName" className="form-label">
                      Last name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="lastName"
                      value={data.lastName}
                      onChange={onChangeHandler}
                      name="lastName"
                      required
                    />
                    
                  </div>

                  <div className="col-12">
                    <label htmlFor="email" className="form-label">
                      Email
                    </label>
                    <div className="input-group has-validation">
                      <span className="input-group-text">@</span>
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        placeholder="Email"
                        required
                        name="email"
                        onChange={onChangeHandler}
                        value={data.email}
                      />
                      
                    </div>
                  </div>


                  <div className="col-12">
                    <label htmlFor="enroll" className="form-label">
                      Enrollment No.
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="enroll"
                      placeholder="0827CD2210__"
                      required
                      value={data.enrollmentNumber}
                      name="enrollmentNumber"
                      onChange={onChangeHandler}
                    />
                    
                  </div>

                  <div className="col-12">
                    <label htmlFor="phone" className="form-label">
                      Phone No.
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      id="phone"
                      placeholder="+91 987654321"
                      value={data.phoneNumber}
                      name="phoneNumber"
                      onChange={onChangeHandler}
                      required
                    />
                  </div>

                  <div className="col-md-5">
                    <label htmlFor="department" className="form-label">
                      Department
                    </label>
                    <select className="form-select" id="department" required name="department" value={data.department} onChange={onChangeHandler}>
                      <option value="">B.Tech</option>
                      <option>B.Tech</option>
                      <option>M.Tech</option>
                      <option>MBA/BBA</option>
                      <option>Pharma</option>
                      <option>BCA/MCA</option>
                      <option>LAW</option>
                    </select>
                    
                  </div>

                  <div className="col-md-4">
                    <label htmlFor="year" className="form-label">
                      Year
                    </label>
                    <select className="form-select" id="year" required name="year" value={data.year} onChange={onChangeHandler}>
                      <option value="">1st Year</option>
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                    </select>
                   
                  </div>

                </div>

                <hr className="my-4" />

                <button className="w-100 btn btn-primary btn-lg" type="submit" disabled={cartItems.length===0}>
                  Continue to checkout
                </button>
              </form>
            </div>
          </div>
        </main>

        <footer className="my-5 pt-5 text-muted text-center text-small">
          <p className="mb-1">&copy; 2025 CampusBytes
          by Jay Chouksey</p>
        </footer>
      </div>
    </div>
    </div>
  );
};

export default PlaceOrder;
