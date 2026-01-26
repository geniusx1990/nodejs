DB_HOST=localhost
DB_PORT=5432
DB_NAME=students_db
DB_USER=postgres
DB_PASS=postgres
PORT=3000

## 2. Start PostgreSQL (Docker)
docker compose up -d

## 3. Install dependencies
npm install

## 4. Run database migrations.
npx sequelize-cli db:migrate

## 4. Start the server.

node server.js


API testing with curl
#Create a student
curl -X POST http://localhost:3000/api/students \
-H "Content-Type: application/json" \
-d '{"name":"Ann","age":20,"group":2}'


##Create a student
curl http://localhost:3000/api/students

##Get student by ID
curl http://localhost:3000/api/students/1

##Update student (PATCH)
curl -X PATCH http://localhost:3000/api/students/1 \
-H "Content-Type: application/json" \
-d '{"age":21}'


##Get students by group
curl http://localhost:3000/api/students/group/2

##Delete student
curl -X DELETE http://localhost:3000/api/students/1

##Data validation check
curl -i -X POST http://localhost:3000/api/students \
-H "Content-Type: application/json" \
-d '{"name":"Invalid","group":1}'

##Verify data is stored in PostgreSQL
docker exec -it students-postgres \
psql -U postgres -d students_db \
-c "SELECT id, name, age, group_id FROM students ORDER BY id;"
