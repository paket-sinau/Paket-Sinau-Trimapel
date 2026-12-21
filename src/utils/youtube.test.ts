import test from 'node:test';
import assert from 'node:assert/strict';
import { extractYoutubeVideoId, toYoutubeEmbedUrl, toYoutubeWatchUrl } from './youtube';

test('extractYoutubeVideoId parses standard, mobile, short, and embed YouTube URLs', () => {
  assert.equal(extractYoutubeVideoId('https://www.youtube.com/watch?v=IP0A6IuvaTM'), 'IP0A6IuvaTM');
  assert.equal(extractYoutubeVideoId('https://m.youtube.com/watch?v=cYd-dyyGMtA&t=30s'), 'cYd-dyyGMtA');
  assert.equal(extractYoutubeVideoId('https://youtu.be/9j-RbmS2gaQ'), '9j-RbmS2gaQ');
  assert.equal(extractYoutubeVideoId('https://www.youtube.com/embed/pfpdGzFUfzQ?rel=0'), 'pfpdGzFUfzQ');
  assert.equal(extractYoutubeVideoId('https://www.youtube.com/shorts/WMT4NBBQjb0'), 'WMT4NBBQjb0');
});

test('extractYoutubeVideoId rejects unsafe protocols and non-YouTube domains', () => {
  assert.equal(extractYoutubeVideoId('javascript:alert(1)'), null);
  assert.equal(extractYoutubeVideoId('https://evil.example/watch?v=IP0A6IuvaTM'), null);
  assert.equal(extractYoutubeVideoId('not a url'), null);
  assert.equal(extractYoutubeVideoId(''), null);
  assert.equal(extractYoutubeVideoId(null), null);
});

test('toYoutubeEmbedUrl and toYoutubeWatchUrl normalize valid URLs cleanly', () => {
  assert.equal(
    toYoutubeEmbedUrl('https://youtu.be/0wz2ZnKoioM'),
    'https://www.youtube.com/embed/0wz2ZnKoioM?rel=0'
  );
  assert.equal(
    toYoutubeWatchUrl('https://www.youtube.com/embed/0wz2ZnKoioM?rel=0'),
    'https://www.youtube.com/watch?v=0wz2ZnKoioM'
  );
});
