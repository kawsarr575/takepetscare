import Image from 'next/image';
import {postImage} from '@/lib/site';

/* Featured image: related SVG illustration, always present in git.
   Takes slug/title only — never the full post object, so internal
   keyword/research fields cannot serialize into client payloads. */
export default function PostImage({post,slug,title,alt,...props}){
  const s=slug||post?.slug;
  return <Image src={postImage({slug:s})} alt={alt||title||post?.title||''} {...props}/>;
}
