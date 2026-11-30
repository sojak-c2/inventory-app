# INVENTORY APP 
#### Author: jsj

## Steps to run:
1. Download the repo
2. change the name of .env.example to .env
3. Run 'npm run prod' in the top level Inventory-Manager-App directory. This will initialize the database, start the backend server, and start the frontend react app.
5. Open up the app in a browser at http://localhost:3000


in top level directory 'npm install express cors pg'


psql -U postgres -W  -d postgres -h localhost -c "CREATE DATABASE inventory_app_database;"

psql "postgres://postgres:password@localhost:5432/inventory_app_database" -f  ./d
atabase/schema.sql


in top level directory 'npm run dev'