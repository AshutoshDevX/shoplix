import { db } from "../config/db.js";



// await db.exec(`
//     create table users(
//     id integer primary key autoincrement,
//     name varchar(200) not null,
//     email varchar(200) unique not null,
//     password varchar(200) not null,
//     role varchar(50) not null default 'user'
//        check(role in ('user','admin')) 
//     ) 
// `)


await db.run(`alter table users add column isVerified integer default 0`)