npx -y create-next-app@latest next_app --ts --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm --yes
Move-Item -Path .\next_app\* -Destination . -Force
Move-Item -Path .\next_app\.* -Destination . -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force next_app
npm install framer-motion clsx tailwind-merge
npm install -D sharp @types/node
node process-images.js
