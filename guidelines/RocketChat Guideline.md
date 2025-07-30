# Hướng dẫn test WebSocket của RocketChat bằng Postman
1. Đường dẫn WebSocket (m/t local):
ws://localhost:3000/websocket -> Bấm nút Connect.
2. Bấm nút connect xong thì gửi message này:
    ```
    {
        "msg": "connect",
        "version": "1",
        "support": ["1"]
    }
    ```
    Sau khi đã connect, (có thể) server sẽ gửi message "ping" đến client (gửi random), cần code để client trả lời lại "pong", nếu không server sẽ close connection.
    ```
    {
        "msg": "pong"
    }
    ```
3. Login, có 2 cách:  
3.1. Login bằng username, password.
    ```
    {
        "msg": "method",
        "method": "login",
        "id":"42",
        "params":[
            {
                "user": { "username": "hung-nguyen" },
                "password": {
                    "digest": "e9cee71ab932fde863338d08be4de9dfe39ea049bdafb342ce659ec5450b69ae",
                    "algorithm":"sha-256"
                }
            }
        ]
    }
    ```
    3.2. Login bằng authToken
    ```
    {
        "msg": "method",
        "method": "login",
        "id": "42",
        "params":[
            { "resume": "bc07QtdRazQACYawL15mEHv-uC9dGwkWd4T2XXYJtjd" }
        ]
    }
    ```
4. Lấy thông tin room của user hiện tại:
    ```
    {
        "msg": "method",
        "method": "rooms/get",
        "id": "42"
    }
    ```
5. Gửi message đến Room / DM:
```
{
    "msg": "method",
    "method": "sendMessage",
    "id": "42",
    "params": [
        {
            "_id": "1002",
            "rid": "GENERAL",
            "msg": "Hello World!"
        }
    ]
}
```
```
{
    "msg": "method",
    "method": "sendMessage",
    "id": "42",
    "params": [
        {
            "_id": "1001",
            "rid": "2YSfFT64kLz3NpHvto57zgyabW4admTQeh",
            "msg": "Hello Hưng Admin"
        }
    ]
}
```

* Get subscription:
```
{
    "msg": "method",
    "method": "subscriptions/get",
    "id": "42"
}
```

* Subscription:
```
{
    "msg": "sub",
    "id": "Yb7vw2idQqLZ2B4WD",
    "name": "general",
    "params":[ "event", false ]
}
```
```
{
    "msg": "sub",
    "id": "Yb7vw2idQqLZ2B4WD",
    "name": "stream-notify-room",
    "params":[
        "GENERAL/event",
        false
    ]
}
```
```
{
    "msg": "sub",
    "id": "Yb7vw2idQqLZ2B4WD",
    "name": "stream-room-messages",
    "params":[
        "GENERAL",
        false
    ]
}
```
```
{
    "msg": "sub",
    "id": "Yb7vw2idQqLZ2B4WD",
    "name": "stream-notify-user",
    "params":[
        "42/event",
        false
    ]
}
```

https://docs.rocket.chat/installing-and-updating/docker-containers/high-availability-install