"use server";

import { getCollection } from "@/lib/db";
import getAuthUser from "@/lib/getAuthUser";
import { productSchema } from "@/lib/rules";
import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(state, formData) {
  // Check is user is signed in
  const user = await getAuthUser();
  if (!user) return redirect("/");

  // Validate form fields
  const name = formData.get("name");
  const price = formData.get("price");
  const description = formData.get("description");

  const validatedFields = productSchema.safeParse({
    name,
    description,
    price,
  });

  // If any form fields are invalid
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      name,
      description,
      price,
    };
  }

  // Save the new post in DB
  try {
    const postsCollection = await getCollection("posts");
    const post = {
      name: validatedFields.data.name,
      description: validatedFields.data.description,
      price: validatedFields.data.price,
      userId: ObjectId.createFromHexString(user.userId),
    };
    await postsCollection.insertOne(post);
  } catch (error) {
    return {
      errors: { name: error.message },
    };
  }

  // Redirect
  redirect("/dashboard");
}

export async function updatePost(state, formData) {
  // Check is user is signed in
  const user = await getAuthUser();
  if (!user) return redirect("/");

  // Validate form fields
  const name = formData.get("name");
  const price = formData.get("price");
  const description = formData.get("description");
  
  const postId = formData.get("postId");

  const validatedFields = productSchema.safeParse({
    name,
    description,
    price,
  });

  // If any form fields are invalid
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      name,
      description,
      price,
    };
  }

  // Find the post
  const postsCollection = await getCollection("posts");
  const post = await postsCollection.findOne({
    _id: ObjectId.createFromHexString(postId),
  });

  // Check the user owns the post
  if (user.userId !== post.userId.toString()) return redirect("/");

  // Update the post in DB
  postsCollection.findOneAndUpdate(
    { _id: post._id },
    {
      $set: {
        name: validatedFields.data.name,
        description: validatedFields.data.description,
        price: validatedFields.data.price,
      },
    }
  );

  // Redirect
  redirect("/dashboard");
}

export async function deletePost(formData) {
  // Check is user is signed in
  const user = await getAuthUser();
  if (!user) return redirect("/");

  // Find the post
  const postsCollection = await getCollection("posts");
  const post = await postsCollection.findOne({
    _id: ObjectId.createFromHexString(formData.get("postId")),
  });

  // Check the auth user owns the post
  if (user.userId !== post.userId.toString()) return redirect("/");

  // Delete the post
  postsCollection.findOneAndDelete({ _id: post._id });

  revalidatePath('/dashboard')
}
