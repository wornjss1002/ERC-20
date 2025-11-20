"use client";

import React, { useEffect, useState } from "react";
import {
  connectWallet,
  getTokenInfo,
  getBalanceOf,
  transferTokens,
  approveTokens,
  getAllowance,
  getOwner,
} from "../lib/web3";
import { contractAddress } from "../lib/constants";
import { ethers } from "ethers";

  
function copyToClipboard(text: string, onSuccess?: () => void, onError?: (e: any) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => onSuccess && onSuccess()).catch((e) => onError && onError(e));
  } else {
    try {
      // fallback
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      onSuccess && onSuccess();
    } catch (e) {
      onError && onError(e);
    }
  }
}

export default function TokenDapp() {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<any>(null);
  const [signer, setSigner] = useState<any>(null);
  const [tokenName, setTokenName] = useState<string>("");
  const [symbol, setSymbol] = useState<string>("");
  const [decimals, setDecimals] = useState<number>(18);
  const [balance, setBalance] = useState<string>("0");
  const [totalSupply, setTotalSupply] = useState<string>("0");
  const [rawTotalSupply, setRawTotalSupply] = useState<string | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);

  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [spender, setSpender] = useState("");
  const [allowanceValue, setAllowanceValue] = useState<string | null>(null);

  async function handleConnect() {
    try {
      const res = await connectWallet();
      setProvider(res.provider);
      setSigner(res.signer);
      setAddress(res.address);

      const info = await getTokenInfo(res.provider);
      setTokenName(String(info.name));
      setSymbol(String(info.symbol));
      setDecimals(Number(info.decimals));
      setRawTotalSupply(String(info.totalSupply));
      setTotalSupply(String(ethers.formatUnits(info.totalSupply, info.decimals)));

      const bal = await getBalanceOf(res.address, res.provider);
      setBalance(String(ethers.formatUnits(bal, info.decimals)));
      try {
        const ownerAddr = await getOwner(res.provider);
        setOwner(String(ownerAddr));
      } catch (e) {
        // ignore owner fetch error but set status
        setTxStatus((e as any)?.message || String(e));
      }
    } catch (err: any) {
      setTxStatus(err?.message || String(err));
    }
  }

  async function refreshBalance() {
    if (!provider || !address) return;
    const bal = await getBalanceOf(address, provider);
    setBalance(String(ethers.formatUnits(bal, decimals)));
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!signer) {
      setTxStatus("지갑을 연결하세요.");
      return;
    }
    if (!ethers.isAddress(toAddress)) {
      setTxStatus("유효하지 않은 받는 주소입니다.");
      return;
    }
    if (Number(amount) <= 0 || isNaN(Number(amount))) {
      setTxStatus("유효한 수량을 입력하세요.");
      return;
    }
    try {
      setTxStatus("트랜잭션 전송 중…");
      await transferTokens(signer, toAddress, amount, decimals);
      setTxStatus("전송 성공");
      setToAddress("");
      setAmount("");
      await refreshBalance();
    } catch (err: any) {
      setTxStatus(err?.message || String(err));
    }
  }

  async function handleApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!signer) {
      setTxStatus("지갑을 연결하세요.");
      return;
    }
    if (!ethers.isAddress(spender)) {
      setTxStatus("유효하지 않은 스펜더 주소입니다.");
      return;
    }
    if (Number(amount) <= 0 || isNaN(Number(amount))) {
      setTxStatus("유효한 수량을 입력하세요.");
      return;
    }
    try {
      setTxStatus("approve 트랜잭션 전송 중…");
      await approveTokens(signer, spender, amount, decimals);
      setTxStatus("approve 성공");
      setSpender("");
      setAmount("");
    } catch (err: any) {
      setTxStatus(err?.message || String(err));
    }
  }

  async function handleCheckAllowance(e: React.FormEvent) {
    e.preventDefault();
    if (!provider || !address) {
      setTxStatus("지갑을 연결하세요.");
      return;
    }
    if (!ethers.isAddress(spender)) {
      setTxStatus("유효하지 않은 스펜더 주소입니다.");
      return;
    }
    try {
      const raw = await getAllowance(address, spender, provider);
      setAllowanceValue(String(ethers.formatUnits(raw, decimals)));
    } catch (err: any) {
      setTxStatus(err?.message || String(err));
    }
  }

  useEffect(() => {
    // no-op: future auto-refresh logic could go here
  }, []);

  async function fetchTokenInfo() {
    if (!provider) {
      setTxStatus("지갑을 연결한 뒤 시도하세요.");
      return;
    }
    try {
      const info = await getTokenInfo(provider);
      setTokenName(String(info.name));
      setSymbol(String(info.symbol));
      setDecimals(Number(info.decimals));
      setRawTotalSupply(String(info.totalSupply));
      setTotalSupply(String(ethers.formatUnits(info.totalSupply, info.decimals)));
      setTxStatus(null);
    } catch (e: any) {
      setTxStatus(e?.message || String(e));
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white dark:bg-zinc-900 rounded-xl dapp-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">{tokenName || "ERC-20 Token"}</h2>
          <p className="muted">{symbol ? `${symbol} · ${decimals} decimals` : "토큰 정보를 불러오는 중..."}</p>
        </div>
        <div className="text-right">
          {!address ? (
            <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-lg shadow" onClick={handleConnect}>
              지갑 연결
            </button>
          ) : (
            <div>
              <div className="text-sm muted">연결된 주소</div>
              <div className="address-row">
                <div className="address-code" style={{flex:1}}>{address}</div>
                <div className="address-actions">
                  <button className="small-btn bg-slate-100 dark:bg-zinc-700" onClick={() => copyToClipboard(address, () => setTxStatus('주소가 복사되었습니다'))}>복사</button>
                  <a className="small-btn bg-transparent text-indigo-600" href={`https://sepolia.etherscan.io/address/${address}`} target="_blank" rel="noopener noreferrer">Etherscan</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1 bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg">
          <div className="text-sm muted mb-2">컨트랙트</div>
          <div className="address-row mb-2">
            <div className="address-code" style={{flex:1}}>{contractAddress}</div>
            <div className="address-actions">
              <button className="small-btn bg-slate-100 dark:bg-zinc-700" onClick={() => copyToClipboard(contractAddress, () => setTxStatus('컨트랙트 주소 복사됨'))}>복사</button>
              <a className="small-btn bg-transparent text-indigo-600" href={`https://sepolia.etherscan.io/address/${contractAddress}`} target="_blank" rel="noopener noreferrer">Etherscan</a>
            </div>
          </div>
          <div className="text-sm muted">소유자</div>
          <div className="address-row mb-3">
            <div className="address-code" style={{flex:1}}>{owner ?? "로딩 중..."}</div>
            <div className="address-actions">
              {owner && <><button className="small-btn bg-slate-100 dark:bg-zinc-700" onClick={() => copyToClipboard(owner, () => setTxStatus('소유자 주소 복사됨'))}>복사</button>
              <a className="small-btn bg-transparent text-indigo-600" href={`https://sepolia.etherscan.io/address/${owner}`} target="_blank" rel="noopener noreferrer">Etherscan</a></>}
            </div>
          </div>
          <div className="text-sm muted">총공급량</div>
          <div className="font-medium mt-1">{totalSupply} {symbol}</div>
          <button className="mt-3 w-full px-3 py-2 bg-sky-600 text-white rounded" onClick={fetchTokenInfo}>토큰 정보 새로고침</button>
        </div>

        <div className="md:col-span-2 p-4 rounded-lg bg-white dark:bg-zinc-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <form onSubmit={handleTransfer} className="p-3 border rounded">
              <h3 className="font-semibold mb-2">전송</h3>
              <label className="text-sm muted">받는 주소</label>
              <input className="dapp-input mb-2" placeholder="0x..." value={toAddress} onChange={(e) => setToAddress(e.target.value)} />
              <label className="text-sm muted">수량 ({symbol || 'token'})</label>
              <input className="dapp-input mb-3" placeholder="예: 10" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button className="w-full px-3 py-2 bg-green-600 text-white rounded" type="submit">전송</button>
            </form>

            <form onSubmit={handleApprove} className="p-3 border rounded">
              <h3 className="font-semibold mb-2">Approve</h3>
              <label className="text-sm muted">스펜더 주소</label>
              <input className="dapp-input mb-2" placeholder="0x..." value={spender} onChange={(e) => setSpender(e.target.value)} />
              <label className="text-sm muted">수량</label>
              <input className="dapp-input mb-3" placeholder="예: 100" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button className="w-full px-3 py-2 bg-orange-600 text-white rounded" type="submit">허용</button>
            </form>
          </div>

          <div className="mt-4 p-3 border rounded">
            <form onSubmit={handleCheckAllowance} className="flex flex-col md:flex-row gap-2 items-start md:items-center">
              <div className="flex-1">
                <label className="text-sm muted">Allowance 조회할 스펜더</label>
                <input className="dapp-input" placeholder="0x..." value={spender} onChange={(e) => setSpender(e.target.value)} />
              </div>
              <button className="px-4 py-2 bg-gray-800 text-white rounded" type="submit">조회</button>
            </form>
            {allowanceValue !== null && <div className="mt-2">Allowance: <span className="font-medium">{allowanceValue} {symbol}</span></div>}
          </div>
        </div>
      </div>

      {txStatus && <div className="mt-4 text-sm text-zinc-700">상태: {txStatus}</div>}
    </div>
  );
}
