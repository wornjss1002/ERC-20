import { contractAddress } from "./constants";
import abi from "./abi.json";
import { ethers } from "ethers";

export async function connectWallet() {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask (or another wallet) not found in the browser");
  }

  const provider = new ethers.BrowserProvider((window as any).ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export function getContract(signerOrProvider: any) {
  return new ethers.Contract(contractAddress, abi as any, signerOrProvider);
}

export async function getTokenInfo(providerOrSigner: any) {
  const contract = getContract(providerOrSigner);
  const [name, symbol, decimals, totalSupply] = await Promise.all([
    contract.name(),
    contract.symbol(),
    contract.decimals(),
    contract.totalSupply(),
  ]);
  return { name, symbol, decimals: Number(decimals), totalSupply };
}

export async function getBalanceOf(address: string, providerOrSigner: any) {
  const contract = getContract(providerOrSigner);
  return contract.balanceOf(address);
}

export async function transferTokens(signer: any, to: string, amount: string, decimals: number) {
  const contract = getContract(signer);
  const value = ethers.parseUnits(amount, decimals);
  const tx = await contract.transfer(to, value);
  return tx.wait();
}

export async function approveTokens(signer: any, spender: string, amount: string, decimals: number) {
  const contract = getContract(signer);
  const value = ethers.parseUnits(amount, decimals);
  const tx = await contract.approve(spender, value);
  return tx.wait();
}

export async function getAllowance(owner: string, spender: string, providerOrSigner: any) {
  const contract = getContract(providerOrSigner);
  return contract.allowance(owner, spender);
}

export async function getOwner(providerOrSigner: any) {
  const contract = getContract(providerOrSigner);
  return contract.owner();
}
