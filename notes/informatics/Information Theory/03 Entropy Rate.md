[^Date]: 2024.03.15
[^Title]: 随机过程的熵率
[^Tag]: Informatics, Information Theory
[^Order]: 3

## 随机过程

在渐进均分性中，我们讨论的是一列独立同分布的随机变量。现在我们要讨论一列并不独立同分布的随机变量，也就是一个[随机过程](/post/178git/#随机过程)$X_1,X_2,\cdots,X_t,\cdots$。下面会用到其中的几个概念：[平稳](/post/178git/#随机过程)的随机过程；[马尔可夫链](/post/178git/#马尔可夫链)，以及齐次马尔可夫链的[状态转移矩阵](/post/178git/#转移矩阵)$P$；满足$\pi^\top P=\pi^\top$的[稳态分布](/post/178git/#稳态分布)$\pi$，有限状态的齐次马尔可夫链一定存在稳态分布。如果马尔可夫链的初始分布就是稳态分布，那么它是一个平稳的随机过程，我们称之为stationary的马尔可夫链。

## 熵率

一个随机过程的熵率(entropy rate)定义为$H(\mathcal{X})=\lim\limits_{n\to\infty}\dfrac{1}{n}H(X_1,X_2,\cdots,X_n)$，它描述前$n$个随机变量的联合熵取平均值随$n$趋向无穷后的取值。

对于一个stationary的随机过程，熵率是well-defined的，因为我们可以证明这一极限始终存在。根据链式法则，$H(X_1,\cdots,X_n)=\sum\limits_{i=1}^{n}H(X_i\mid X_1,\cdots,X_{i-1})$，于是$\lim\limits_{n\to\infty} \dfrac{1}{n}\sum\limits_{i=1}^{n}H(X_i\mid X_1,\cdots,X_{i-1})$。现在对于stationary的随机过程，我们注意到$H(X_n\mid X_1,\cdots,X_{n-1})$一定是收敛的：根据条件熵的性质，始终成立$H(X_{n+1}\mid X_1,\cdots, X_n)\leq H(X_{n+1}\mid X_2,\cdots,X_n)$，而根据stationary这就等于$H(X_{n}\mid X_1,\cdots,X_{n-1})$。也即$H(X_n\mid X_1,\cdots,X_{n-1})$一定是随$n$递减的，而由于熵是非负的，它有下界$0$。那么根据单调有界必收敛，$H(X_n\mid X_1,\cdots,X_{n-1})$一定收敛，我们把这个极限记为$H'(\mathcal{X})$。根据Cauchy命题，熵率$H(\mathcal{X})$恰好等于这个极限$H'(\mathcal{X})$。因此对于stationary的随机过程，也可以定义熵率为$\lim\limits_{n\to\infty}H(X_n\mid X_1,\cdots,X_{n-1})$。这通常是更容易计算的，它描述了前$n$个随机变量对随后的随机变量贡献的信息的极限情况。换言之，它描述了随着时间增长时熵的<u>增长率</u>。

对于stationary的马尔可夫链，$H(\mathcal{X})=H'(\mathcal{X})=\lim\limits_{n\to\infty}H(X_n\mid X_1,\cdots,X_{n-1})=\lim\limits_{n\to\infty}H(X_n\mid X_{n-1}) =\lim\limits_{n\to\infty}H(X_2\mid X_{1})=H(X_2\mid X_{1})$。设$X_1$的可能取值集合为$\{v_i\}$，取$v_i$的概率为$\mu_i$，则$H(X_2\mid X_1)=\sum\limits_{i}\mu_i H(X_2\mid X_1=v_i) =\sum\limits_{i}\mu_i\sum\limits_{j}(-P_{ij}\log P_{ij})$。对于一般的马尔可夫链，我们可以证明（见[chihao的随机过程](https://notes.sjtu.edu.cn/s/MrxpBF2DI#The-Existence-of-Stationary-Distribution)）如果它满足irreducible与aperiodic，那么它有唯一的稳态分布，并且任意初始分布都会收敛于稳态分布。自然，此时取$\mu$为这个稳态分布代入上式依然会得到正确的熵率。

## 马尔可夫链的函数

对于stationary马尔可夫链$X_1,\cdots,X_n,\cdots$和函数$\phi$，由$\phi$给出了新的一列随机变量$Y_i=\phi(X_i)$，我们称它为马尔可夫链$\mathcal{X}$的函数$\mathcal{Y}$。此时，我们并不能由此说明$Y_i$是马尔可夫链。事实上很多时候$\mathcal{Y}$并不是马尔可夫链。然而由于$\mathcal{X}$是时间无关的(stationary)，因此$\mathcal{Y}$也势必是时间无关的。因此，用同样的方法可以论证熵率$H(\mathcal{Y})=H'(\mathcal{Y})=\lim\limits_{n\to\infty}H(Y_n\mid Y_1,\cdots,Y_{n-1})$依然是well-defined的。

在计算熵率$H(\mathcal{Y})$时，如果仅仅计算$H(Y_n\mid Y_1,\cdots,Y_{n-1})$是难以判断收敛的，因为收敛数列本身的差分是不足以判断收敛情况的（调和级数就是例子）。为此，我们希望能给出$H(\mathcal{Y})$的关于$n$的上下界，如果上下界充分靠近就能判定收敛。在定义stationary随机过程的熵率时，我们已经证明了单调递减性$H(Y_{n+1}\mid Y_1,\cdots, Y_n)\leq H(Y_{n}\mid Y_1,\cdots,Y_{n-1})$，这其实已经给出了上界$H(\mathcal{Y})\leq H(Y_n\mid Y_1,\cdots,Y_{n-1})$始终成立。对于下界，我们惊奇地发现只要把$Y_1$替换为$X_1$，就得到了下界$H(\mathcal{Y})\geq H(Y_n\mid X_1,Y_2,\cdots,Y_{n-1})$，并且

这一对上下界最终会夹逼收敛到$H(\mathcal{Y})$。推导如下：由于$Y_1$是$X_1$的函数，因此在$H(Y_{n}\mid X_1,Y_2\cdots,Y_{n-1})$中增加条件$Y_1$并不会改变熵的大小，于是$H(Y_{n}\mid X_1,Y_2,\cdots,Y_{n-1})=H(Y_{n}\mid X_1,Y_1,Y_2,\cdots,Y_{n-1})$。而$X$是马尔可夫链，所以再往里加入$X_0,X_{-1},\cdots$以及对应的函数值$Y_0,Y_{-1},\cdots$所有这些过时的条件也完全不能改变熵，因此又有$=H(Y_n\mid X_{-k},\cdots,X_0,X_1,Y_{-k},\cdots,Y_0,Y_1,Y_2,\cdots,Y_{n-1})$。现在丢掉所有$X$的条件，熵会变大，也即$\leq H(Y_n\mid Y_{-k},\cdots,Y_0,Y_1,\cdots,Y_{n-1})$。根据stationary，平移$k+1$个时间单位，得到$H(Y_{n}\mid X_1,Y_2\cdots,Y_{n-1})\leq H(Y_{n+k+1}\mid Y_1,\cdots,Y_{n+k})$。RHS在$k\to\infty$时就是$H(\mathcal{Y})$，因此$H(Y_{n}\mid X_1,Y_2\cdots,Y_{n-1})\leq H(\mathcal{Y})$。最后我们要验证$n\to \infty$时，$H(Y_n\mid Y_1,\cdots,Y_{n-1})-H(Y_n\mid X_1,Y_2,\cdots,Y_{n-1})\to 0$。首先，把$H(Y_n\mid X_1,Y_2,\cdots,Y_{n-1})$写作$H(Y_n\mid X_1,Y_1,Y_2,\cdots,Y_{n-1})$，那么这个差可以等价地写作互信息$I(Y_n;X_1\mid Y_1,\dots,Y_{n-1})$。要证它趋于0，只需证级数$\sum\limits_{i=1}^{\infty}I(Y_i;X_1\mid Y_1,\cdots,Y_{i-1})$收敛，而根据链式法则，这个级数等价于$\lim\limits_{n\to\infty}I(X_1;Y_1,Y_2,\cdots,Y_n)$。而$I(X_1;Y_1,\cdots,Y_n)$始终有上界$H(X_1)$，并且级数$\sum\limits_{i=1}^{\infty}I(Y_i;X_1\mid Y_1,\cdots,Y_{i-1})$显然是正项的。因此收敛得证。

最终我们得到了夹逼：$H(Y_{n}\mid X_1,Y_2\cdots,Y_{n-1})\leq H(\mathcal{Y})\leq H(Y_n\mid Y_1,\cdots,Y_{n-1})$。

## 参考文献

[1] Thomas M. Cover, Joy A. Thomas - Elements of Information Theory
[2] 程帆 - 上海交通大学2024春，信息论
