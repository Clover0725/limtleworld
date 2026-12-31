#!/bin/sh
# 올리기 전에 실행한다. 파일 내용으로 버전을 만들어 붙여서, 바뀐 파일을 브라우저가 옛것으로 쓰지 않게 한다.
cd "$(dirname "$0")" || exit 1
V=$(cat config.js motion.js admin.js receipt.js firestore.rules *.webp | sha1sum | cut -c1-8)
sed -i -E "s#(\./(config|motion|admin|receipt)\.js|\./firestore\.rules|[a-z]+\.webp)(\?v=[0-9a-f]+)?#\1?v=$V#g" index.html admin.html votes.html
echo "$V"
