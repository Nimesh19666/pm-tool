import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  HttpLink,
} from "@apollo/client";

const link = new HttpLink({
  uri: "http://127.0.0.1:8000/graphql/",
});

const client = new ApolloClient({
  link: link,
  cache: new InMemoryCache(),
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  // Remove <React.StrictMode> wrapper
  <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
);
