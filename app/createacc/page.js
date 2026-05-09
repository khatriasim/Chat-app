"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';

const Page = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setApiError(result.error || 'Registration failed');
        setLoading(false);
        return;
      }

      setSuccessMsg('Account created successfully! Redirecting to login...');

      setTimeout(() => {
        router.push('/login');
      }, 1500);

    } catch (error) {
      console.error('Registration error:', error);
      setApiError('Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center p-4'>
      <div className='bg-white p-6  rounded-lg shadow-sm border-2 w-full max-w-md'>
        <img className='w-16' src="msg.webp" alt="" />
        <h1 className='font-bold text-2xl mb-4'>Create Account</h1>

        {apiError && (
          <div className='bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4'>
            ❌ {apiError}
          </div>
        )}

        {successMsg && (
          <div className='bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4'>
            ✅ {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          
          {/* USERNAME */}
          <div>
            <label className='block mb-1 font-medium'>Name:</label>
            <input
              className='border-2 w-full px-3 py-2 rounded focus:outline-none focus:border-blue-500'
              placeholder='User'
              {...register("username", {
                required: "Username is required",
                minLength: { value: 3, message: "Min length is 3" },
                maxLength: { value: 10, message: "Max length is 10" },
              })}
            />
            {errors.username && (
              <span className='text-red-500 text-sm'>{errors.username.message}</span>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className='block mb-1 font-medium'>Email:</label>
            <input
              type='email'
              className='border-2 w-full px-3 py-2 rounded focus:outline-none focus:border-blue-500'
              placeholder='user@gmail.com'
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Invalid email format",
                },
              })}
            />
            {errors.email && (
              <span className='text-red-500 text-sm'>{errors.email.message}</span>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className='block mb-1 font-medium'>Password:</label>
            <input
              type='password'
              className='border-2 w-full px-3 py-2 rounded focus:outline-none focus:border-blue-500'
              placeholder='******'
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Min length is 8" },
                maxLength: { value: 12, message: "Max length is 12" },
              })}
            />
            {errors.password && (
              <span className='text-red-500 text-sm'>{errors.password.message}</span>
            )}
          </div>

          <button
            className='w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium'
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className='mt-4 text-center'>
          <h2 className='text-gray-600'>
            Already have an account?{' '}
            <button
              className='text-blue-800 hover:text-blue-900 hover:underline font-medium'
              onClick={() => router.push("/login")}
            >
              Login
            </button>
          </h2>
        </div>

        <img src="image.webp" alt="" className='mt-4' />
      </div>
    </div>
  );
};

export default Page;
