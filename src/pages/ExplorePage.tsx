import { FeedList } from '../features/feed/FeedList'
import { useExploreFeed } from '../features/feed/queries'

export function ExplorePage() {
  const feed = useExploreFeed()

  return (
    <>
      <h1 className="border-b border-tinta/15 px-4 py-4 text-xl font-extrabold">Explorar</h1>
      <FeedList feed={feed} emptyMessage="Ainda não há posts para explorar. Volte mais tarde." />
    </>
  )
}
