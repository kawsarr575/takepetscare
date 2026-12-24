import Image from 'next/image';
import {postImage} from '@/lib/posts';

/* Featured image: related SVG illustration, always present in git. */
export default function PostImage({post,alt,...props}){
  return <Image src={postImage(post)} alt={alt||post.title} {...props}/>;
}
