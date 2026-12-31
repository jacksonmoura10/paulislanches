import { createContext, useContext, useState } from 'react';

const CartContext = createContext({});

function getStoredCart() {
  try {
    const clientCartData = localStorage.getItem('paulislanches:cartInfo');
    const parsed = clientCartData ? JSON.parse(clientCartData) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem('paulislanches:cartInfo');
    return [];
  }
}

export const CartProvider = ({ children }) => {
  const [cartProducts, setCartProducts] = useState(getStoredCart);

  const updateLocalStorage = (products) => {
    localStorage.setItem('paulislanches:cartInfo', JSON.stringify(products));
  };

  const putProductInCart = (product) => {
    const cartIndex = cartProducts.findIndex((prd) => prd.id === product.id);
    let newProductsInCart = [];

    if (cartIndex >= 0) {
      newProductsInCart = [...cartProducts];
      newProductsInCart[cartIndex].quantity =
        newProductsInCart[cartIndex].quantity + 1;
    } else {
      newProductsInCart = [...cartProducts, { ...product, quantity: 1 }];
    }

    setCartProducts(newProductsInCart);
    updateLocalStorage(newProductsInCart);
  };

  const clearCart = () => {
    setCartProducts([]);
    updateLocalStorage([]);
  };

  const deleteProduct = (productId) => {
    const newCart = cartProducts.filter((prd) => prd.id !== productId);
    setCartProducts(newCart);
    updateLocalStorage(newCart);
  };

  const increaseProduct = (productId) => {
    const newCart = cartProducts.map((prd) =>
      prd.id === productId ? { ...prd, quantity: prd.quantity + 1 } : prd
    );

    setCartProducts(newCart);
    updateLocalStorage(newCart);
  };

  const decreaseProduct = (productId) => {
    const cartIndex = cartProducts.findIndex((prd) => prd.id === productId);

    if (cartProducts[cartIndex].quantity > 1) {
      const newCart = cartProducts.map((prd) =>
        prd.id === productId
          ? { ...prd, quantity: prd.quantity - 1 }
          : prd
      );

      setCartProducts(newCart);
      updateLocalStorage(newCart);
    } else {
      deleteProduct(productId);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartProducts,
        putProductInCart,
        clearCart,
        deleteProduct,
        increaseProduct,
        decreaseProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  return useContext(CartContext);
};