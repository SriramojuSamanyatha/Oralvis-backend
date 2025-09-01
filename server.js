const express = require('express')
const cors = require("cors")
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const bcrypt = require('bcrypt')

const databasePath = path.join(__dirname, 'database.db')

const app = express()
const port = 3004;
app.use(express.json());
app.use(cors())


let db = null

const initializeDbAndServer = async () => {
  try {
    db = await open({
      filename: databasePath,
      driver: sqlite3.Database,
    })

    app.listen(3004, () =>
      console.log('Server Running at http://localhost:3004/'),
    )
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initializeDbAndServer()

const validatePassword = password => {
  return password.length > 4
}


app.post('/signin', async (request, response) => {
  const {email, password,role} = request.body
  console.log(email,password)
  const hashedPassword = await bcrypt.hash(password, 10)
  const selectUserQuery = `SELECT * FROM users WHERE email = '${email}';`
  const databaseUser = await db.get(selectUserQuery)
  console.log(databaseUser)
  if (databaseUser === undefined) {
    const createUserQuery = `
     INSERT INTO users (email,password,role)
     VALUES ('${email}','${hashedPassword}','${role}');
      `;
    if (validatePassword(password)) {
      try {
        await db.run(createUserQuery);
        
        response.json({message:'User created successfully'})
      }catch (error) {
        console.log("Error creating user:",error)
        response.status(500).send('Internal Server Error')
      }
    } else {
      response.status(400)
      response.send('Password is too short')
    }
  } else {
    response.status(400)
    response.send('User already exists')
  }
})


app.post('/login', async (request, response) => {
  const {email, password} = request.body
  console.log(email,password)
  const selectUserQuery = `SELECT * FROM users WHERE email = '${email}';`
  const databaseUser = await db.get(selectUserQuery)

  if (databaseUser === undefined) {
    response.status(400)
    response.send('Invalid user')
  } else {
    const isPasswordMatched = await bcrypt.compare(
      password,
      databaseUser.password,
    )
    if (isPasswordMatched === true) {
      response.send('Login success!')
    } else {
      response.status(400)
      response.send('Invalid password')
    }
  }
})

app.get('/Home', async (req, res) => {
    const getUsersQuery = `
    SELECT * FROM users
    ;`
   
  const usersArray = await db.all(getUsersQuery);
  res.send(usersArray)
});


app.post('/patientdata', async (request, response) => {
  const {patientName,scanType,region} = request.body
  console.log(patientName,scanType,region)
  
  const selectUserQuery = `SELECT * FROM patient WHERE patientName = '${patientName}';`
  const databaseUser = await db.get(selectUserQuery)
  console.log(databaseUser)
  if (databaseUser === undefined) {
    const createUserQuery = `
     INSERT INTO patient (patientName,scanType,region)
     VALUES ('${patientName}','${scanType}','${region}');
      `;
    
      try {
        await db.run(createUserQuery);
        
        response.json({message:'Patient Details Added successfully'})
      }catch (error) {
        console.log("Error creating user:",error)
        response.status(500).send('Internal Server Error')
      }
    } 
   else {
    response.status(400)
    response.send('Patient already exists')
  }
})

app.get('/patientdata', async (req, res) => {
    const getPatientQuery = `
    SELECT * FROM patient;`
   
  const patientArray = await db.all(getPatientQuery);
  res.send(patientArray)
});
