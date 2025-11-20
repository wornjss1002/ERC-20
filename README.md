This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## DApp: ERC-20 테스트 가이드

1) 의존성 설치

```bash
npm install
```

2) 개발 서버 실행

```bash
npm run dev
```

3) 브라우저에서 `http://localhost:3000` 접속 후 MetaMask를 Sepolia(테스트넷)으로 설정

4) 준비된 파일
- `src/lib/constants.ts`: 배포한 컨트랙트 주소 (문자열)
- `src/lib/abi.json`: ABI

5) 테스트 시나리오
- 지갑 연결: 페이지의 "지갑 연결 (MetaMask)" 버튼 클릭
- 잔액 조회: 연결 후 자동으로 잔액과 토큰 정보가 표시됩니다.
- 전송: 받는 주소와 수량 입력 후 "전송" 클릭 (수량은 토큰 단위로 입력)
- Approve: 스펜더 주소와 수량 입력 후 "허용" 클릭
- Allowance 조회: 스펜더 주소 입력 후 "조회" 클릭

6) 참고
- `contractAddress` 및 `abi.json`을 변경하면 DApp이 해당 컨트랙트를 사용합니다.
- MetaMask에서 Sepolia RPC가 보이지 않는 경우, 네트워크를 수동 추가해야 합니다.

문제가 있거나 추가 기능(트랜잭션 히스토리, Etherscan 링크 등)을 원하면 알려주세요.
# ERC-20
