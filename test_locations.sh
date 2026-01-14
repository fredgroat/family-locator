#!/bin/bash
# Full test script for Family Locator backend

echo "1. Root check"
curl http://localhost:3000/
echo -e "\n"

echo "2. Add multiple locations for Fred"
for i in 1 2 3; do
  curl -X POST http://localhost:3000/locations/location \
    -H "Content-Type: application/json" \
    -d "{\"user\":\"Fred\",\"lat\":-27.$i,\"lon\":153.$i}"
  echo -e "\n"
done

echo "3. Add multiple locations for Alice"
for i in 1 2; do
  curl -X POST http://localhost:3000/locations/location \
    -H "Content-Type: application/json" \
    -d "{\"user\":\"Alice\",\"lat\":-28.$i,\"lon\":152.$i}"
  echo -e "\n"
done

echo "4. Get all locations"
curl http://localhost:3000/locations
echo -e "\n"

echo "5. Get locations for Fred"
curl http://localhost:3000/locations/Fred
echo -e "\n"

echo "6. Get latest location for Fred"
curl http://localhost:3000/locations/Fred/latest
echo -e "\n"

echo "7. Get locations for Alice"
curl http://localhost:3000/locations/Alice
echo -e "\n"

echo "8. Get latest location for Alice"
curl http://localhost:3000/locations/Alice/latest
echo -e "\n"

echo "9. Update location with ID=1"
curl -X PUT http://localhost:3000/locations/1 \
  -H "Content-Type: application/json" \
  -d '{"user":"Fred","lat":-27.99,"lon":153.99}'
echo -e "\n"

echo "10. Delete location with ID=1"
curl -X DELETE http://localhost:3000/locations/1
echo -e "\n"

echo "11. Get all locations after update/delete"
curl http://localhost:3000/locations
echo -e "\n"
