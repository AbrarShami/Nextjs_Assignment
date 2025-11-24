"use client";

import { useActionState } from "react";

export default function BlogForm({ handler, post }) {
  const [state, action, isPending] = useActionState(handler, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="postId" defaultValue={post?._id} />
      <div>
        <label htmlFor="name">Name</label>
        <input
          type="text"
          name="name"
          defaultValue={state?.name || post?.name}
        />
        {state?.errors?.name && <p className="error">{state.errors.name}</p>}
      </div>
      <div>
        <label htmlFor="price">Price</label>
        <input
          type="number"
          name="price"
          defaultValue={state?.price || post?.price}
        />
        {state?.errors?.price && <p className="error">{state.errors.price}</p>}
      </div>
      <div>
        <label htmlFor="description">Description</label>
        <textarea
          name="description"
          rows="6"
          defaultValue={state?.description || post?.description}
        ></textarea>
        {state?.errors?.description && (
          <p className="error">{state.errors.description}</p>
        )}
      </div>

      <button disabled={isPending} className="btn-primary">
        {isPending ? "Loading..." : "Submit"}
      </button>
    </form>
  );
}
