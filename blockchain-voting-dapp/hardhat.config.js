require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.17",
  networks: {
    // This configuration is for the local Hardhat network
    localhost: {
      url: "http://127.0.0.1:8545/",
      chainId: 31337,
    },
    // This is the new configuration for Ganache
    ganache: {
      url: "http://127.0.0.1:7545", // Default Ganache RPC server
      // The accounts will be provided by Ganache itself
    },
  },
};
