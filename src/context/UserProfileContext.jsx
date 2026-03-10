import React, { createContext, useContext, useEffect, useState } from 'react';

// Create a context to hold the user profile data
export const UserProfileContext = createContext();

// Create a custom hook to access the user profile data from the context
export const useUserProfile = () => useContext(UserProfileContext);

// Provide the context at the top level of your component tree
export const UserProfileProvider = ({ children }) => {
  
  const [userProfile, setUserProfile] = useState(() => {
    return localStorage.getItem('userProfile') ? JSON.parse(localStorage.getItem('userProfile')) : null;
  });

  const [aiModels, setAIModels] = useState(() => {
    return localStorage.getItem('aiModels') ? JSON.parse(localStorage.getItem('aiModels')) : [];
  });

  const [latestAddedAIModelId, setLatestAddedAIModelId] = useState(null)

  const [currentAI, setCurrentAI] = useState(()=>{
    return localStorage.getItem('currentAI') ? JSON.parse(localStorage.getItem('currentAI')) : null;
  })
  const [clearChat, setClearChat] = useState(false)

  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile])
  
  useEffect(() => {
  localStorage.setItem("aiModels", JSON.stringify(aiModels))  
  }, [aiModels])

  useEffect(() => {
    localStorage.setItem("currentAI", JSON.stringify(currentAI))
  }, [currentAI])
  

  // console.log("➡️userProfile", userProfile?.email);
  // console.log("aiModels", aiModels[0].aiModelName);
  console.log("😍😍latestAddedAIModelId", latestAddedAIModelId);
  console.log("😍😍currentAI", currentAI);

  return (
    <UserProfileContext.Provider value={{ userProfile, setUserProfile, aiModels, setAIModels, latestAddedAIModelId, setLatestAddedAIModelId, currentAI, setCurrentAI, clearChat, setClearChat }}>
      {children}
    </UserProfileContext.Provider>
  );
};



// import React, { createContext, useContext, useState, useEffect } from 'react';

// const UserProfileContext = createContext();

// export const useUserProfile = () => useContext(UserProfileContext);

// export const UserProfileProvider = ({ children }) => {
//   // Load userProfile and aiModels from localStorage on initial render
//   const [userProfile, setUserProfile] = useState(() => {
//     const storedUserProfile = localStorage.getItem('userProfile');
//     return storedUserProfile ? JSON.parse(storedUserProfile) : null;
//   });

//   const [aiModels, setAIModels] = useState(() => {
//     const storedAIModels = localStorage.getItem('aiModels');
//     return storedAIModels ? JSON.parse(storedAIModels) : [];
//   });

//   // Update localStorage whenever userProfile or aiModels changes
//   useEffect(() => {
//     localStorage.setItem('userProfile', JSON.stringify(userProfile));
//   }, [userProfile]);

//   useEffect(() => {
//     localStorage.setItem('aiModels', JSON.stringify(aiModels));
//   }, [aiModels]);

//   return (
//     <UserProfileContext.Provider value={{ userProfile, setUserProfile, aiModels, setAIModels }}>
//       {children}
//     </UserProfileContext.Provider>
//   );
// };
