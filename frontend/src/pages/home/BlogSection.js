import React, { useEffect, useState } from 'react';
import SectionTitle from '../../components/SectionTitle';
import SinglePost from '../../components/Blog/SinglePost';
import axios from 'axios'; // nhớ cài nếu chưa: npm install axios
import config from '../../config';
import { HOME_MOCK_DATA, USE_HOME_MOCK_DATA } from './homeMockData';
const Blog = () => {
    const [posts, setPosts] = useState([]); // Luôn khởi tạo là mảng
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            if (USE_HOME_MOCK_DATA) {
                setPosts(HOME_MOCK_DATA.blogs);
                setLoading(false);
                return;
            }
            try {
                const res = await axios.get(`${config.API_URL}/api/blog/`); // Đảm bảo đúng endpoint
                // Nếu res.data không phải mảng -> gán [] để tránh lỗi
                if (Array.isArray(res.data)) {
                    setPosts(res.data.length ? res.data : HOME_MOCK_DATA.blogs);
                } else {
                    console.warn("API không trả về mảng, dữ liệu nhận được:", res.data);
                    setPosts(HOME_MOCK_DATA.blogs); 
                }
            } catch (err) {
                console.error('Lỗi khi lấy bài viết:', err);
                setPosts(HOME_MOCK_DATA.blogs);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    return (
        <div className="react-blog__area blog__area pt---120 pb---120 graybg-home">
            <div className="container blog__width">
                <SectionTitle Title="News and Blogs" />

                {loading ? (
                    <p>Đang tải bài viết...</p>
                ) : posts.length === 0 ? (
                    <p>Chưa có bài viết nào.</p>
                ) : (
                    <div className="row">
                        {posts.slice(0, 4).map((data, index) => (
                            <div
                                key={index}
                                className="col-xxl-3 col-xl-3 col-lg-3 col-md-6 col-sm-12 col-12"
                            >
                                <div className="h-full flex flex-col">
                                    <SinglePost
                                        blogID={data.id}
                                        blogImage={data.image}
                                        blogTitle={data.title}
                                        blogAuthor={data.author}
                                        blogPublishedDate={data.publishedDate}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Blog;
