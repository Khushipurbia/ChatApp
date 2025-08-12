// ye apna node server hai jo ki handle karega socket io connection ko handle karega

const io = require("socket.io")(8000, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const users = {}; // socket.id -> { name, room }

io.on('connection', socket => {
    socket.on('join-room', ({ name, room }) => {
        socket.join(room); // join that specific room
        users[socket.id] = { name, room };

        socket.to(room).emit('user-joined', name);

        // Message receive/send only in that room
        socket.on('send', message => {
            socket.to(room).emit('receive', {
                message: message,
                name: users[socket.id].name
            });
        });
    });

    socket.on('disconnect', () => {
        const user = users[socket.id];
        if (user && user.room) {
            socket.to(user.room).emit('left', user.name);
            delete users[socket.id];
        }
    });
});

// apan ne 8000 port liya hai, konsa bhi le sakte ho
// apan ne yaha kya kiya ki, socket io apne ko chahiye 8000 port pe, to io ko initialise kar diya, ab apan socket.io server jo hai isko run kar rahe hai jo http instance se attach karta hai apne aap ko, ab apan ne jo sochet.io ko jo run kara hai, vo listen karega incoming events ko, ab yaha par kya hoga ki socket jo hai vo particcular connection, to io.on ka matlab kya hua ki ek socket.io instance hai jo ki bahut saare socket connection ko listen karega, jaise ki khushi ne connect kiya, harry ne kiya, divya ne kiya and all..............to io.on jo hai vo un sab ko listen karega, or socket.on ka kya matlab hai ki jab bhi koi particular connection ke sath kuch hoga, to us particular connection ke sath kya hona chahiye, vo socket.om handle karega
// ek socket.on agar user joint event bhejra hai to mai kya karu, to users ko ek key dedo socket.id key dedo, or kya karo is equal to kardo name
// socket.on jo hai vo event accpet kar raha hai, to agar kabhi bhi user joint event mila, to mai kya karunga ki name ko set kardunga user ke andar, to users ke andar append kar dunga ki socketid=name
// jaise hi user ne join kiya, to pehle se 5 agar chat kar rahe hai, to jab 6th ne join kiya, to pehle ke paancho ko bhi to paat chalna chahiye ki usne join kiya, to socket.broadcast.emit kya karega ki jisne join kiya hai usko chodh ke baaki sab ko bataega ki user ne join kiya hai
// to matlab jaise hi koi new user join karega, socket.on jo hai vo aapend kardega users mai, or socket.broadcast jo hai vo sabko bata dega, event bhej dega ki user joined, usse dusro ko pata chal jaega ki user ne join kiya hai, or name bhi bhej dega isliye name likha
// to apan ne socket.on ko bataya ki kya karna hai jab new user join karta hai
// ab apan dusra socket.on bana rahe hai, vaha apan bata rahe ki agar jab koi chat message bhejra hai tab kya karna hai
// ab maanlo rohan ne koi msg bheja ki bhai how are you, to apan ne simple sa event le liya send, to us message ko handle karo, ki usko broadcast kardo baaki sab logo, unko msg receive karwa do, isliye apan ne event de diya receive name ka, to message dedo, or name mai user ka dedo, vaha andar socket.id dedo
// socket.on ka matlab hai ye event agar milta hai server ko to vo callback run karega, to if new user ne join kiya hai, to sabse pehle users ko update kardo, or socket.broadcast.emit kardo ki user joined or us user ka naam dedo
// ab socket.on matlab ki agar koi send karta hai to sabko broadcast kardo or ksine bheja hai uska naam dedo, event ka naam apan ne man se likha, send receive and all.................
