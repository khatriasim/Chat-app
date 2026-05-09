"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";

const Page = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const [loading, setloading] = useState(false);
  const [serverError, setserverError] = useState("")
  const router = useRouter();

  const onSubmit = async (data) => {
    setloading(true);
    console.log("Data:: ", data)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });
      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(result.user));
        localStorage.setItem("token", result.token);
        console.log("Token:: ", result.token)
        router.push("/");
      } else {
        setserverError(result.error)
      }
    } catch (err) {
      console.log("login error", err);
    } finally {
      setloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-lg shadow-sm border-2 w-full max-w-md">
        <div>
          <img className="w-16" src="msg.webp" alt="" />
        </div>
        <h1 className="font-bold">Login to Account</h1>
        <form onSubmit={handleSubmit(onSubmit)}>
          <label htmlFor="email">Email: </label>
          <input
            className="border-2"
            placeholder="user@gmail.com"
            {...register("email", {
              required: { value: true, message: "this is required" },
              minLength: { value: 3, message: "min length is 3" },
              maxLength: { value: 25, message: "max length is 25" },
            })}
          />
          <div>
            {errors.email && (
              <span className="text-red-500">{serverError}</span>
            )}
          </div>

          <label htmlFor="email">Password: </label>
          <input
            className="border-2"
            type="password"
            placeholder="******"
            {...register("password", {
              required: { value: true, message: "this is required" },
              minLength: { value: 3, message: "min length is 8" },
              maxLength: { value: 25, message: "max length is 12" },
            })}
          />
          <div>
            {errors.password && (
              <span className="text-red-500">{serverError}</span>
            )}
          </div>
          <button
            className="text-blue-800 hover:text-blue-800 hover:underline cursor-pointer"
            type="submit"
          >
            {" "}
            {loading ? "logging in..." : "Login"}
          </button>
        </form>
        <div>
          <p>
            Dont have a account{" "}
            <span>
              <button
                onClick={() => {
                  router.push("/createacc");
                  console.log("Redirecting  ..")
                }}
                className="text-blue-700 hover:text-blue-800 hover:underline"
              >
                Register
              </button>
            </span>
          </p>
        </div>
        <img src="image.webp" alt="" />
      </div>
      <div></div>
    </div>
  );
};

export default Page;
