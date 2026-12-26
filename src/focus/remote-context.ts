import { createContext, useContext } from 'react'

const RemoteContext = createContext(true)

const RemoteProvider = RemoteContext.Provider

function useIsRemoteHeard(): boolean {
  return useContext(RemoteContext)
}

export { RemoteProvider, useIsRemoteHeard }
