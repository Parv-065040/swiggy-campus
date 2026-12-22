# Deploy Swiggy Campus

This repository is a React + TypeScript + Vite static web app. It uses HashRouter, so client-side routes are URL-hash based and do not require server rewrites.

## Deploy on Vercel

1. Open https://vercel.com/new and sign in.
2. Choose **Import Git Repository** and select `Parv-065040/swiggy-campus`.
3. Keep the root directory as `./`.
4. Confirm:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
5. Click **Deploy**.
6. Open the generated production URL in an incognito window and test Home, Explore, Campus Drop, Group Order and Partner View.
7. Share the production URL. Vercel deployment URLs are publicly accessible by default unless deployment protection is enabled.

## Automatic updates

Once Git integration is connected, pushes to the production branch create production deployments. Other branches can create preview deployments.

## Prototype limits

The app is a competition prototype. Check its in-app notices: sample menus, pickup windows, partner records, order states and operational dashboard figures may be simulated. It is not an official Swiggy service and does not process live payments or dispatch real orders.
