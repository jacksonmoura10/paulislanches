import { createContext, useContext, useState } from 'react';

const UserContext = createContext({});

const getStoredUser = () => {
  const user = localStorage.getItem('@paulislanches:user');
  const token = localStorage.getItem('@paulislanches:token');

  if (!user || !token) {
    return null;
  }

  try {
    return { token, ...JSON.parse(user) };
  } catch {
    localStorage.removeItem('@paulislanches:user');
    localStorage.removeItem('@paulislanches:token');
    return null;
  }
};

export const UserProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(getStoredUser);

  const putUserData = (userData) => {
    setUserInfo(userData);

    localStorage.setItem('@paulislanches:user', JSON.stringify(userData));
    localStorage.setItem('@paulislanches:token', userData.token);
  };

  const logout = () => {
    setUserInfo(null);

    localStorage.removeItem('@paulislanches:user');
    localStorage.removeItem('@paulislanches:token');
  };

  return (
    <UserContext.Provider value={{ userInfo, putUserData, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  return useContext(UserContext);
};
