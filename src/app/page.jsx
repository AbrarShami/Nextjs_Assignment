import PostCard from "@/components/PostCard";
import { getCollection } from "@/lib/db";
import getAuthUser from "@/lib/getAuthUser";
import { redirect } from "next/navigation";
export default async function Home() {
  const postsCollection = await getCollection("posts");
  const posts = await postsCollection?.find().sort({ $natural: -1 }).toArray();
  const authUser = await getAuthUser();
  if (authUser) {
    if (posts) {
      return (
        <div className="grid grid-cols-2 gap-6">
          {posts.map((post) => (
            <div key={post._id}>
              <PostCard post={post} />
            </div>
          ))}
        </div>
      );
    } else {
      return <p>Failed to fetch the data from database.</p>;
    }
  }
  else {
    return redirect("/login");;
  }

}
