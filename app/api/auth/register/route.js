import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req) {
    try {
    const { username, email, password } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    await connectDB();

    // const existingUser = await User.findOne({ 
    //   $or: [{ email }, { username }] 
    // });

    // if (existingUser) {
    //   if (existingUser.email === email) {
    //     return NextResponse.json(
    //       { error: 'Email already registered' },
    //       { status: 400 }
    //     );
    //   }
    //   if (existingUser.username === username) {
    //     return NextResponse.json(
    //       { error: 'Username already taken' },
    //       { status: 400 }
    //     );
    //   }
    // }

const existinguser = await User.findOne({username})
const existingemail = await User.findOne({email})

if(existinguser){
    return NextResponse.json(
        { error : "user already exists"}
    )
}
if(existingemail){
    return NextResponse.json(
        { error : "email already exists"}
    )
}

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);


    const newuser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    return NextResponse.json(
      { 
        message: 'User registered successfully',
        user: {
          id: newuser._id,
          username: newuser.username,
          email: newuser.email
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again later.' },
      { status: 500 }
    );
  }
}