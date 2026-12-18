const express = require("express");
const path = require("path");
const userRoute = require("./routes/user");

const app = express();
const PORT = 8000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));


app.get("/", (req,res) => {
    res.render("home");
})

app.use("/user", userRoute);



app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});