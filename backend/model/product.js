import { db } from "../config/db.js";


await db.exec(`
    create table Products(
    id integer primary key, 
    name varchar(200) not null,
    description text,
    price integer not null,
    category varchar(100) not null,
    stock integer not null,
    images text not null,
    rating integer default 0,
    numReviews integer default 0,
    createdAt datetime default current_timestamp
    )`)


await db.run('alter table products rename column images to image')