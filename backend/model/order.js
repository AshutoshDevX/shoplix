import { db } from "../config/db.js";

await db.exec('PRAGMA foreign_keys = ON');

await db.exec(`
    create table Orders(
    id integer primary key autoincrement,
    user_id integer not null,
    total_amount decimal(10,2),
    full_name varchar(255) not null,
    street varchar(255) not null,
    city varchar(100) not null,
    postal_code varchar(20) not null,
    country varchar(100) not null,

    payment_id varchar(255),
    status text not null default 'pending'
       check (status in ('pending', 'shipped', 'delivered')),
    
    created_at datetime default current_timestamp,
    updated_at datetime default current_timestamp,

    foreign key (user_id) references users(id)
    )
`)


await db.exec(`
    create table order_items(
    id integer primary key autoincrement,
    order_id integer not null,
    product_id integer not null,
    qty integer not null check (qty >= 1),
    price decimal(10,2) not null,
    foreign key (order_id) references orders(id)
    on delete cascade,
    foreign key (product_id) references products(id)
    )
    `)