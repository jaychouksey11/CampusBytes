import React, { useContext, useEffect, useState } from 'react';
import {StoreContext} from '../../context/StoreContext';
import axios from 'axios';
import { assets } from '../../assets/assets';
import './MyOrders.css';

const MyOrders = () => {
    const {token} =useContext(StoreContext);
    const [data, setData] = useState([]);

    const fetchOrders =async ()=>{
      const response = await axios.get('http://localhost:8080/api/orders', {
        headers: {"Authorization": `Bearer ${token}`}});
        setData(response.data);
    };

    useEffect(()=>{
        if(token){
            fetchOrders();
        }
    }, [token]);
  return (
    <div className='container'>
        <div className="py-5 row justify-content-center">
            <div className="col-11 card">
                <table className='table table-responsive'>
                    <tbody>
                        {
                            data.map((orders, index) =>{
                                return (
                                    <tr key={index}>
                                        <td>
                                            <img src={assets.delivery} alt="" height={50} width={50}/>
                                        </td>
                                        <td>
                                            {orders.orderedItems.map((item, index) =>{
                                                if (index === orders.orderedItems.length-1) {
                                                    return item.name+" x "+item.quantity;
                                                }else{
                                                    return item.name+" x "+item.quantity+" , ";
                                                }
                                            })}
                                        </td>
                                        <td>₹{orders.amount.toFixed(2)}</td>
                                        <td>Items: {orders.orderedItems.length}</td>
                                        <td className="fw-bold text-capitalize">&#x25cf;{orders.orderStatus}</td>
                                        <td>
                                            <button className='btn btn-sm btn-warning' onClick={fetchOrders}>
                                                <i className='bi bi-arrow-clockwise'></i>
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })
                        }
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
}

export default MyOrders;
