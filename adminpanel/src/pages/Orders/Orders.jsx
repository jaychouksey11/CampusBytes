import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { assets } from '../../assets/assets';

const Orders = () => {
  const [data, setData] = useState([]);

  const fetchOrders =async () =>{
    const response = await axios.get("http://localhost:8080/api/orders/all");
    setData(response.data);
  };

  const updateStatus= async(event, orderId) =>{
    const response = await axios.patch(`http://localhost:8080/api/orders/status/${orderId}?status=${event.target.value}`);
    if(response.status===200){
      await fetchOrders();
    }
  }

  useEffect(() =>{
    fetchOrders();
  }, []);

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
                                            <img src={assets.parcel} alt="" height={50} width={50}/>
                                        </td>
                                        <td>
                                            <div>
                                            {orders.orderedItems.map((item, index) =>{
                                                if (index === orders.orderedItems.length-1) {
                                                    return item.name+" x "+item.quantity;
                                                }else{
                                                    return item.name+" x "+item.quantity+" , ";
                                                }
                                            })}
                                            </div>
                                            
                                            
                                        </td>
                                        <td>₹{orders.amount.toFixed(2)}</td>
                                        <td>Items: {orders.orderedItems.length}</td>
                                      
                                        <td>
                                            <select  className="form-control" onChange={(event) => updateStatus(event, orders.id)} value={orders.orderStatus}>
                                              <option value="Food Preparing">Food Preparing</option>
                                              <option value="Order Ready">Order Ready</option>
                                              <option value="Order Collected">Order Collected</option>
                                            </select>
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

export default Orders;

