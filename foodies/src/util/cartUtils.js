export const calculateCartTotals = (cartItems, quantites) =>{
     //calculations
  const subtotal =cartItems.reduce((acc, food) => acc+ food.price * quantities[food.id], 0);
  const tax= subtotal*0.1; //10% tax
  const total = subtotal + tax;

  return {subtotal, tax, total};
}